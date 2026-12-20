// Studio motion v2 (candidate): v1's timeline, bake and foot lock, with the walking faults corrected. v1 files are imported
// unchanged; only the behaviour below differs.
//  - swing: a smooth (minimum-jerk shaped) lift, added only where the capture clears the floor too little (v1 added a
//    square 5.5 cm step to every swing);
//  - planted feet: each stance keeps one yaw near where the body faces, not the yaw of its first frame;
//  - ankles and knees: corrected as joints (Legs.js); elbows: swing layer; starts and stops: eased;
//  - age: posture, balance and timing from the profile's `body` block (not a scaled adult).
import * as THREE from 'three';
import { LabCast as LabCast1, FPS } from '../v1/Lab.js';
import { fixLeg, elbowSwing } from './Legs.js';

const D = Math.PI / 180; const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const lerp = (a, b, k) => a + (b - a) * k;
export { FPS };

/** distance fraction of a walk that accelerates for r of its time, cruises, and brakes for r */
function eased(u, r) {
  const v = 1 / (1 - r); if (u <= 0) return 0; if (u >= 1) return 1;
  const ramp = (x) => v * (x / 2 - (r / (2 * Math.PI)) * Math.sin(Math.PI * x / r)); // smooth speed 0 -> v over r
  if (u < r) return ramp(u); if (u > 1 - r) return 1 - ramp(1 - u);
  return ramp(r) + v * (u - r);
}

export class LabCast extends LabCast1 {
  compile(name, spec) {
    const plan = super.compile(name, spec); const b = spec.body || {};
    for (const s of plan.segs) if (s.kind === 'walk' && (s.short || spec.startStop === false)) s.ease = clamp((b.ramp ?? 0.4) / Math.max(0.6, s.dur), 0.1, 0.4);
    if (b.irregular) for (const s of plan.segs) if (s.kind === 'walk') s.irregular = b.irregular;
    return plan;
  }
  segU(sg, t) {
    if (!sg.ease && !sg.irregular) return super.segU(sg, t);
    const dur = sg.dur; let x = t - sg.start;
    if (sg.irregular) x += sg.irregular * 0.5 * Math.sin(2 * Math.PI * x / 0.93 + 1.3) * clamp(x / 0.4) * clamp((dur - x) / 0.4); // uneven step times
    if (sg.ease) x = x < 0 ? 0 : x > dur ? dur : eased(x / dur, sg.ease) * dur;
    return (sg.at || 0) + x * (sg.rate || 1);
  }
  footLock(A, T, spec) {
    super.footLock(A, T, { ...spec, swingLift: 0 });
    const legs = spec.legs || {}; const F = T.F; const rec = T.rec;
    for (const s of ['Left', 'Right']) {
      const st = T.stances[s]; const corr = T.fix[s];
      // one yaw per stance: the captured median, kept within the profile's toe-out of where the body faces
      if (T.fyT) {
        const lim = (legs.yawLimit ?? 25) * D; const yawAt = (f) => Math.atan2(rec.toe[s][f].x - rec.ank[s][f].x, rec.toe[s][f].z - rec.ank[s][f].z);
        const yT = T.fyT[s], yW = T.fyW[s]; const val = st.map(([a, b]) => { const r = []; for (let f = a; f <= b; f++) r.push(wrap(yawAt(f) - T.H[f])); r.sort((p, q) => p - q); let lo = -lim, hi = lim; const y = clamp(r[r.length >> 1], lo, hi); return y + T.H[(a + b) >> 1]; });
        let k = 0; for (let f = 0; f < F; f++) { while (k < st.length && st[k][1] < f) k++; if (k < st.length && f >= st[k][0]) { yT[f] = val[k]; yW[f] = 1; } else if (yW[f] > 0) { const p = k > 0 ? val[k - 1] : val[0], n = val[Math.min(k, val.length - 1)]; const a = k > 0 ? st[k - 1][1] : 0, b = k < st.length ? st[k][0] : F - 1; const u = clamp((f - a) / Math.max(1, b - a)); yT[f] = p + wrap(n - p) * u * u * (3 - 2 * u); } }
      }
      // swing clearance
      const min = legs.minClear ?? 0.03; const y = (f) => rec.ank[s][f].y + corr[f * 3 + 1];
      const add = new Float32Array(F);
      for (let k = 1; k < st.length; k++) {
        const a = st[k - 1][1], b = st[k][0]; if (b - a < 4) continue;
        const dist = Math.hypot(rec.ank[s][b].x + corr[b * 3] - rec.ank[s][a].x - corr[a * 3], rec.ank[s][b].z + corr[b * 3 + 2] - rec.ank[s][a].z - corr[a * 3 + 2]); if (dist < 0.03) continue;
        let peak = 0; for (let f = a; f <= b; f++) peak = Math.max(peak, y(f) - lerp(y(a), y(b), (f - a) / (b - a)));
        const need = min - peak; if (need <= 0) continue;
        for (let f = a; f <= b; f++) { const u = (f - a) / (b - a); add[f] = need * 64 * (u * (1 - u)) ** 3; }
      }
      for (let f = 0; f < F; f++) corr[f * 3 + 1] += add[f];
    }
  }
  applyFrame(A, T, f, k, P, full) {
    super.applyFrame(A, T, f, k, P, full);
    if (!full || T.spec?.seat || !T.wW) return;
    const spec = T.spec; const b = spec.body || {}; const F = T.F; const i = clamp(f, 0, F - 1), j = Math.min(F - 1, i + 1);
    const w = clamp(lerp(T.wW[i], T.wW[j], k));
    const feet = ['Left', 'Right'].map((s) => { const foot = A.b[`${s}Foot`], toe = A.b[`${s}ToeBase`]; return { s, p: A.pos(`${s}Foot`), knee: A.pos(`${s}Leg`), fq: foot.getWorldQuaternion(new THREE.Quaternion()), tq: toe?.getWorldQuaternion(new THREE.Quaternion()) }; });
    // age posture and balance: pelvis, trunk, arms. The feet are put back afterwards.
    const phase = T.stepPh ? lerp(T.stepPh[i], T.stepPh[j], k) : 0;
    const dy = -(b.softKnee || 0) * T.L + (b.bounce || 0) * w * (Math.cos(2 * phase) - 1) * 0.5;
    if (dy) A.shift('Hips', 0, dy, 0);
    // where each ankle should be (the foot lock's own target). If a leg cannot reach it, the pelvis comes down
    // that much: a planted foot must not be dragged.
    if (T.sway) { let drop = 0; for (const ft of feet) {
      const c = T.fix[ft.s]; const tgt = T.rec.ank[ft.s][i].clone().lerp(T.rec.ank[ft.s][j], k); tgt.x += lerp(c[i * 3], c[j * 3], k); tgt.z += lerp(c[i * 3 + 2], c[j * 3 + 2], k); tgt.y = Math.max(tgt.y + lerp(c[i * 3 + 1], c[j * 3 + 1], k), this.ground(tgt.x, tgt.z) + A.restPos[`${ft.s}Foot`].y - 0.002); ft.p = tgt;
      const hip = A.pos(`${ft.s}UpLeg`); const max = 0.995 * (hip.distanceTo(A.pos(`${ft.s}Leg`)) + A.pos(`${ft.s}Leg`).distanceTo(A.pos(`${ft.s}Foot`)));
      const h = Math.hypot(hip.x - tgt.x, hip.z - tgt.z); if (h < max) drop = Math.max(drop, (hip.y + dy * 0 - tgt.y) - Math.sqrt(max * max - h * h));
    } if (drop > 0) A.shift('Hips', 0, -Math.min(drop, 0.12 * T.L), 0); }
    if (b.roll && w > 0) { A.turn('Spine', 0, 0, b.roll * D * w * Math.sin(phase)); A.turn('Neck', 0, 0, -b.roll * D * w * Math.sin(phase)); }
    if (b.trunkPitch) { A.turn('Spine', b.trunkPitch * D * 0.5, 0, 0); A.turn('Spine1', b.trunkPitch * D * 0.5, 0, 0); A.turn('Neck', -b.trunkPitch * D * 0.8, 0, 0); }
    if (b.guard) { const g = b.guard * D * (0.4 + 0.6 * w); A.turn('LeftArm', 0, 0, g); A.turn('RightArm', 0, 0, -g); }
    A.holder.updateMatrixWorld(true);
    for (const ft of feet) {
      const { s } = ft; const hip = A.pos(`${s}UpLeg`), ank = A.pos(`${s}Foot`);
      if (ank.distanceToSquared(ft.p) > 1e-9) { const n = ft.p.clone().sub(hip).normalize(); const pole = ft.knee.clone().sub(hip); pole.addScaledVector(n, -pole.dot(n)); if (pole.lengthSq() < 1e-8) pole.copy(A.dir(0, 0, 1)); A.ik(`${s}UpLeg`, `${s}Leg`, `${s}Foot`, ft.p, pole); }
      const foot = A.b[`${s}Foot`]; const q = ft.fq.clone();
      if (b.flatFoot && w > 0) { const toeDir = A.restPos[`${s}ToeBase`].clone().sub(A.restPos[`${s}Foot`]); const now = toeDir.clone().applyQuaternion(q.clone().multiply(A.restQ[`${s}Foot`].clone().invert())); const low = clamp((A.restPos[`${s}Foot`].y + 0.02 - (ft.p.y - this.ground(ft.p.x, ft.p.z))) / 0.02); const flat = V(now.x, toeDir.y, now.z).normalize(); const qf = new THREE.Quaternion().setFromUnitVectors(now.clone().normalize(), flat); q.premultiply(new THREE.Quaternion().slerp(qf, b.flatFoot * w * low)); }
      foot.quaternion.copy(foot.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q)); foot.updateMatrixWorld(true);
      const toe = A.b[`${s}ToeBase`]; if (toe) { toe.quaternion.copy(toe.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(ft.tq)); toe.updateMatrixWorld(true); }
      fixLeg(A, s, spec.legs);
    }
    if (spec.elbow) elbowSwing(A, spec.elbow, w);
    if (P.armClear) this.armClear(A, P.armClear);
  }
  bake(name, A, spec, opts) {
    const T = super.bake(name, A, spec, opts);
    // step phase from the feet: pi per step, used by the waddle and the bounce
    T.stepPh = new Float32Array(T.F); const marks = [...T.stances.Left.map((s) => [s[0], 0]), ...T.stances.Right.map((s) => [s[0], 1])].sort((a, b) => a[0] - b[0]);
    for (let m = 0, ph = 0, f = 0; f < T.F; f++) { while (m + 1 < marks.length && marks[m + 1][0] <= f) { m++; ph += Math.PI; } const n = marks[m + 1]; T.stepPh[f] = ph + (n ? Math.PI * clamp((f - marks[m][0]) / Math.max(1, n[0] - marks[m][0])) : 0); }
    return T;
  }
}
