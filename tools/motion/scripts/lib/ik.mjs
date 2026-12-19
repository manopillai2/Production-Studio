// Foot-plant cleanup used by bake_clip.mjs. During every flat stance (contact = 1) the ankle is pinned to one point (its
// mean over the stance) by analytic two-bone IK of thigh + shin. The knee is a pure hinge (axis fixed in the thigh frame,
// from the bind pose), so it bends forward only; the foot keeps its world rotation. Weight ramps in/out over RAMP frames.
// Stances where the foot yaws more than PIVOT_DEG (pivot turns) pin the ball instead and are re-labelled 0.5 (roll/pivot),
// because a pivoting foot must not be locked flat by FootLock.
import { BONES, clipFrame } from './rig.mjs';
import { qMul, qConj, qRot, qNorm, qFrom2, qSlerp, qAxisAngle, vSub, vAdd, vScale, vLen, vNorm, vDot, vCross } from './quat.mjs';
import { ranges } from '../contacts.mjs';

const B = Object.fromEntries(BONES.map((b, i) => [b, i]));
const getQ = (clip, f, b) => { const k = f * 104 + b * 4; return [clip.q[k], clip.q[k + 1], clip.q[k + 2], clip.q[k + 3]]; };
const setQ = (clip, f, b, q) => { const k = f * 104 + b * 4; for (let i = 0; i < 4; i++) clip.q[k + i] = +q[i].toFixed(5); };

export function hingeLocal(rig, S) {
  const P = rig.restP, W = rig.restW;
  const th = vNorm(vSub(P[B[S + 'Leg']], P[B[S + 'UpLeg']]));
  const nw = vNorm(vCross(th, [0, 0, -1]));
  const loc = (bi) => { const v = qRot(qConj(W[bi]), nw); v[1] = 0; return vNorm(v); };
  return { up: loc(B[S + 'UpLeg']), lg: loc(B[S + 'Leg']) };
}

/** solve leg S at frame f so the ankle reaches goal (world) */
export function solveLeg(rig, clip, f, S, goal, footW = null) {
  const pose = clipFrame(rig, clip, f);
  const iU = B[S + 'UpLeg'], iL = B[S + 'Leg'], iF = B[S + 'Foot'];
  const a = vLen(rig.bones[iL].t), b = vLen(rig.bones[iF].t);
  const H = pose.P[iU];
  let d = vLen(vSub(goal, H)); const u = vNorm(vSub(goal, H));
  d = Math.min(Math.max(d, Math.abs(a - b) + 1e-4), (a + b) * 0.99995);
  const ca = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))), sa = Math.sqrt(1 - ca * ca);
  const hl = hingeLocal(rig, S);
  let n = qRot(pose.W[iU], hl.up); n = vNorm(vSub(n, vScale(u, vDot(n, u))));
  const v = vCross(u, n);
  const K = vAdd(H, vScale(vAdd(vScale(u, ca), vScale(v, sa)), a)); const A = vAdd(H, vScale(u, d));
  const Wu = qFrom2([0, 1, 0], hl.up, vNorm(vSub(K, H)), n);
  const Wl = qFrom2([0, 1, 0], hl.lg, vNorm(vSub(A, K)), n);
  const Wf = footW || pose.W[iF]; const parentW = pose.W[B.Hips];
  const loc = (Wp, W, bi) => qNorm(qMul(qConj(rig.bones[bi].q), qMul(qConj(Wp), W)));
  const keep = (q, ref) => (q[0] * ref[0] + q[1] * ref[1] + q[2] * ref[2] + q[3] * ref[3] < 0 ? q.map((x) => -x) : q);
  setQ(clip, f, iU, keep(loc(parentW, Wu, iU), getQ(clip, f, iU)));
  setQ(clip, f, iL, keep(loc(Wu, Wl, iL), getQ(clip, f, iL)));
  setQ(clip, f, iF, keep(loc(Wl, Wf, iF), getQ(clip, f, iF)));
}

const RAMP = 3, PIVOT_DEG = 10;
const yawOf = (q) => { const v = qRot(q, [0, 1, 0]); return Math.atan2(v[0], v[2]) * 180 / Math.PI; };
/** pin flat stances. Returns {before, after, pivots, heelLift, maxDropCm} (cm at rig scale, before = raw retarget travel) */
export function footPlant(rig, clip) {
  const stats = { before: 0, after: 0, pivots: 0, heelLift: 0, maxDropCm: 0 };
  const L = rig.legLen; const legs = [[0, 'Left'], [1, 'Right']];
  const reachOf = (S) => 0.995 * (vLen(rig.bones[B[S + 'Leg']].t) + vLen(rig.bones[B[S + 'Foot']].t));
  // ---- 1. plans (lock point and foot rotation per flat stance) and blended goals per frame
  const goalsBy = {};
  for (const [k, S] of legs) {
    const c = clip.contacts.map((x) => x[k]); const iF = B[S + 'Foot'], iT = B[S + 'ToeBase'];
    const plan = [];
    for (const [s, e] of ranges(c, (v) => v === 1).filter(([s, e]) => e - s >= 2)) {
      const poses = []; for (let f = s; f <= e; f++) poses.push(clipFrame(rig, clip, f));
      const P = poses.map((p) => p.P[iF]), T = poses.map((p) => p.P[iT]);
      stats.before = Math.max(stats.before, ...P.map((p) => vLen(vSub(p, P[0])) * 100), ...T.map((p) => vLen(vSub(p, T[0])) * 100));
      const yaws = poses.map((p) => yawOf(p.W[iF])); let ymin = 1e9, ymax = -1e9;
      for (const y of yaws) { const d = ((y - yaws[0] + 540) % 360) - 180; ymin = Math.min(ymin, d); ymax = Math.max(ymax, d); }
      const pivot = ymax - ymin > PIVOT_DEG;
      const mean = (arr) => arr.reduce((m, p) => vAdd(m, vScale(p, 1 / arr.length)), [0, 0, 0]);
      plan.push({ s, e, pivot, lock: pivot ? mean(T) : mean(P), rot: poses[Math.floor(poses.length / 2)].W[iF] });
      if (pivot) { stats.pivots++; for (let f = s; f <= e; f++) clip.contacts[f][k] = 0.5; }
    }
    const goals = new Map();
    for (const p of plan) for (let f = p.s - RAMP; f <= p.e + RAMP; f++) {
      if (f < 0 || f >= clip.frames) continue;
      const w = f < p.s ? (f - (p.s - RAMP - 1)) / (RAMP + 1) : f > p.e ? ((p.e + RAMP + 1) - f) / (RAMP + 1) : 1;
      const prev = goals.get(f); if (!prev || prev.w < w) goals.set(f, { w, p });
    }
    goalsBy[S] = goals;
  }
  const goalAt = (S, f, o) => {
    const g = goalsBy[S].get(f); if (!g) return null; const { w, p } = g; const ws = w * w * (3 - 2 * w);
    const iF = B[S + 'Foot'], iT = B[S + 'ToeBase'];
    const lockAnkle = p.pivot ? vSub(p.lock, qRot(o.W[iF], rig.bones[iT].t)) : p.lock;
    return { w, p, goal: vAdd(o.P[iF], vScale(vSub(lockAnkle, o.P[iF]), ws)), rot: p.pivot ? null : qSlerp(o.W[iF], p.rot, ws) };
  };
  // ---- 2. hips solve: lower the hips where a pinned foot is out of reach (max 3% of the leg), smoothed
  const need = new Array(clip.frames).fill(0);
  for (let f = 0; f < clip.frames; f++) {
    const o = clipFrame(rig, clip, f);
    for (const [, S] of legs) {
      const g = goalAt(S, f, o); if (!g) continue;
      const v = vSub(g.goal, o.P[B[S + 'UpLeg']]); const R = reachOf(S); const len = vLen(v);
      if (len <= R) continue; const vu = v[1]; const disc = vu * vu - len * len + R * R;
      const d = disc >= 0 ? -vu - Math.sqrt(disc) : -vu; need[f] = Math.max(need[f], Math.min(d, 0.03 * L));
    }
  }
  const mx = need.map((_, f) => Math.max(...need.slice(Math.max(0, f - 3), f + 4)));
  const drop = mx.map((_, f) => { const w = mx.slice(Math.max(0, f - 3), f + 4); return w.reduce((a, b) => a + b, 0) / w.length; });
  for (let f = 0; f < clip.frames; f++) if (drop[f] > 0) { clip.hips[f][1] = +(clip.hips[f][1] - drop[f] / L).toFixed(5); stats.maxDropCm = Math.max(stats.maxDropCm, drop[f] * 100); }
  // ---- 3. leg IK per frame
  for (const [k, S] of legs) {
    const iF = B[S + 'Foot'], iT = B[S + 'ToeBase'];
    const frames = [...goalsBy[S].keys()]; const orig = new Map(frames.map((f) => [f, clipFrame(rig, clip, f)]));
    for (const f of frames) {
      const o = orig.get(f); let { w, goal, rot } = goalAt(S, f, o);
      if (rot) {
        // still out of reach: lift the heel about the ball, as a real foot does, and label the frame as toe roll (0.5)
        const H = o.P[B[S + 'UpLeg']], reach = reachOf(S);
        if (vLen(vSub(goal, H)) > reach) {
          const ball = vAdd(goal, qRot(rot, rig.bones[iT].t)); const fwd = vSub(ball, goal); fwd[1] = 0;
          let lat = vNorm(vCross([0, 1, 0], vNorm(fwd)));
          const at = (th) => vAdd(ball, qRot(qAxisAngle(lat, th), vSub(goal, ball)));
          if (at(0.05)[1] < goal[1]) lat = vScale(lat, -1);
          let lo = 0, hi = 1.0; for (let it = 0; it < 30; it++) { const m = (lo + hi) / 2; if (vLen(vSub(at(m), H)) > reach) lo = m; else hi = m; }
          goal = at(hi); rot = qMul(qAxisAngle(lat, hi), rot); if (w === 1) clip.contacts[f][k] = 0.5; stats.heelLift++;
        }
      }
      solveLeg(rig, clip, f, S, goal, rot);
    }
    for (const [s, e] of ranges(clip.contacts.map((x) => x[k]), (v) => v === 1)) {
      const p0 = clipFrame(rig, clip, s);
      for (let f = s; f <= e; f++) { const q = clipFrame(rig, clip, f); stats.after = Math.max(stats.after, vLen(vSub(q.P[iF], p0.P[iF])) * 100, vLen(vSub(q.P[iT], p0.P[iT])) * 100); }
    }
  }
  return stats;
}

/** generic two-bone solve (upper u, lower l, end e) to an end goal, pole = current middle joint; end keeps its world rotation */
export function solveTwoBone(rig, clip, f, upper, lower, end, goal) {
  const pose = clipFrame(rig, clip, f);
  const iU = B[upper], iL = B[lower], iE = B[end];
  const a = vLen(rig.bones[iL].t), b = vLen(rig.bones[iE].t);
  const S0 = pose.P[iU], M0 = pose.P[iL];
  let d = vLen(vSub(goal, S0)); const u = vNorm(vSub(goal, S0));
  d = Math.min(Math.max(d, Math.abs(a - b) + 1e-4), (a + b) * 0.9995);
  const ca = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))), sa = Math.sqrt(1 - ca * ca);
  let v = vSub(M0, S0); v = vSub(v, vScale(u, vDot(v, u))); if (vLen(v) < 1e-7) v = [0, -1, 0]; v = vNorm(v);
  const M = vAdd(S0, vScale(vAdd(vScale(u, ca), vScale(v, sa)), a)); const E = vAdd(S0, vScale(u, d));
  const arc = (from, to) => { const x = vNorm(from), y = vNorm(to); const c = vCross(x, y); return qNorm([c[0], c[1], c[2], 1 + vDot(x, y)]); };
  const Wu = qMul(arc(qRot(pose.W[iU], [0, 1, 0]), vSub(M, S0)), pose.W[iU]);
  const lowerDir = qRot(qMul(Wu, qMul(rig.bones[iL].q, getQ(clip, f, iL))), [0, 1, 0]);
  const Wl = qMul(arc(lowerDir, vSub(E, M)), qMul(Wu, qMul(rig.bones[iL].q, getQ(clip, f, iL))));
  const parentW = pose.W[rig.bones[iU].parent];
  const loc = (Wp, W, bi) => qNorm(qMul(qConj(rig.bones[bi].q), qMul(qConj(Wp), W)));
  const keep = (q, ref) => (q[0] * ref[0] + q[1] * ref[1] + q[2] * ref[2] + q[3] * ref[3] < 0 ? q.map((x) => -x) : q);
  setQ(clip, f, iU, keep(loc(parentW, Wu, iU), getQ(clip, f, iU)));
  setQ(clip, f, iL, keep(loc(Wu, Wl, iL), getQ(clip, f, iL)));
  setQ(clip, f, iE, keep(loc(Wl, pose.W[iE], iE), getQ(clip, f, iE)));
}

/** keep hands above the floor: the cartoon arm is about as long as the leg (adult: 0.65 of it), so floor reaches go through
 *  the ground; raise the wrist by arm IK (elbow bends more) so the hand tip stays >= 1.2 cm up. Returns frames fixed. */
export function handFloor(rig, clip, margin = 0.012) {
  let fixed = 0;
  for (const S of ['Left', 'Right']) {
    const need = new Array(clip.frames).fill(0);
    for (let f = 0; f < clip.frames; f++) {
      const p = clipFrame(rig, clip, f); const iH = B[S + 'Hand'], iI = B[S + 'HandIndex1'];
      const tip = vAdd(p.P[iI], qRot(p.W[iI], [0, vLen(rig.bones[iI].t), 0]));
      const low = Math.min(tip[1], p.P[iI][1], p.P[iH][1]); if (low < margin) need[f] = margin - low;
    }
    const mx = need.map((_, f) => Math.max(...need.slice(Math.max(0, f - 2), f + 3)));
    const sm = mx.map((_, f) => { const w = mx.slice(Math.max(0, f - 2), f + 3); return w.reduce((a, b) => a + b, 0) / w.length; });
    for (let f = 0; f < clip.frames; f++) {
      const r = Math.max(sm[f], need[f]); if (r <= 0) continue;
      const p = clipFrame(rig, clip, f); const wrist = p.P[B[S + 'Hand']];
      solveTwoBone(rig, clip, f, S + 'Arm', S + 'ForeArm', S + 'Hand', vAdd(wrist, [0, r, 0])); fixed++;
    }
  }
  return fixed;
}
