// Episode 51 v2 CAST rig: the v1 skinned figure (TwelveCastRig.js, untouched) plus the palm-level guard (pattern of Nick7Hands.palmLevel, written for this rig).
// The two-bone IK only gives the forearm a direction: the roll of the forearm bone (which carries the cuff, the mitten and its thumb) is whatever the bend plane leaves,
// so a hand target that crosses the body flips the mitten 100-170 degrees in one frame. limbs() now rolls each forearm bone about its own axis so the palm normal faces
// a smooth wanted direction (torso frame, p.palm[i], default: inward, slightly down and forward). The roll is a pure function of the pose (no state).
// Palm normal in the forearm bone frame is (-side, 0, 0) (the mitten thumb sits at the medial-forward side, see TwelveCast2Figures.baseBody2).
import * as THREE from 'three';
import { Figure, solveLimb, aimBone, makePose as makePose1, proportions, torsoZ } from './TwelveCastRig.js';
export { solveLimb, aimBone, proportions, torsoZ };
const { sin, cos, atan2, max, min, abs } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const _qa = new THREE.Quaternion(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _pq = new THREE.Quaternion();
const fa = V(), na = V(), nw = V(), pa = V(), pb = V(), ex = V(), ey = V(), ez = V(), wl = V(), wl2 = V(), wl3 = V();
const DEF_PALM = (sg) => [-sg * 0.9, -0.3, 0.35];

export function makePose() {
  const p = makePose1(); p.palm = [null, null]; // wanted palm normal (torso frame) per hand or null for the default
  return p;
}

export class Figure2 extends Figure {
  constructor(spec, build) { super(spec, build); this.palmN = [V(0, 0, 1), V(0, 0, 1)]; this.palmC = [V(), V()]; this.rollApplied = [0, 0]; this.headFwd = V(0, 0, 1); }
  limbs(p) {
    const P = this.P, b = this.b;
    const sp = b.spine.matrixWorld; ex.setFromMatrixColumn(sp, 0).normalize(); ez.setFromMatrixColumn(sp, 2).normalize(); ey.setFromMatrixColumn(sp, 1).normalize();
    const ox = ex.x, oy = ex.y, oz = ex.z, bx = ez.x, by = ez.y, bz = ez.z, dx = ey.x, dy = ey.y, dz = ey.z;
    for (let i = 0; i < 2; i++) {
      const s = i === 0 ? 'L' : 'R', sgn = i === 0 ? 1 : -1, h = p.hand[i], pole = p.armPole[i];
      this.reach[i] = solveLimb(b['sh' + s], b['el' + s], P.U, P.W, h.x, h.y, h.z, pole ? pole[0] : sgn * ox * 0.75 - bx * 0.55 - dx * 0.3, pole ? pole[1] : sgn * oy * 0.75 - by * 0.55 - dy * 0.3, pole ? pole[2] : sgn * oz * 0.75 - bz * 0.55 - dz * 0.3);
      const el = b['el' + s];
      this.hand[i].set(0, -P.W, 0).applyMatrix4(el.matrixWorld);
      // ---- palm level: roll the forearm bone about its own axis so the palm normal faces the wanted direction
      pa.setFromMatrixPosition(el.matrixWorld); fa.copy(this.hand[i]).sub(pa); const fl = fa.length();
      if (fl > 1e-5) {
        fa.multiplyScalar(1 / fl); el.getWorldQuaternion(_q); na.set(-sgn, 0, 0).applyQuaternion(_q); // current palm normal (world)
        const w = p.palm[i] || DEF_PALM(sgn); nw.set(0, 0, 0).addScaledVector(ex, w[0]).addScaledVector(ey, w[1]).addScaledVector(ez, w[2]);
        nw.normalize(); pa.copy(na).addScaledVector(fa, -na.dot(fa)); // the wanted palm is blended with the inward / forward / down axes, each projected on the plane normal to the forearm: smooth even when the wanted direction runs along the forearm
        // minimal-arc transport of the hanging palm (inward, thumb forward) to the current forearm direction: no singularity except a hand straight up
        _qa.setFromUnitVectors(wl2.copy(ey).multiplyScalar(-1), fa); wl.copy(ex).multiplyScalar(-sgn).applyQuaternion(_qa); pb.set(0, 0, 0);
        wl3.copy(ey).multiplyScalar(-1); for (const [vv, aw] of [[nw, 3], [wl, 1.5], [wl3, 0.9]]) { const dd = vv.dot(fa), pl2 = Math.sqrt(Math.max(0, 1 - dd * dd)); pb.addScaledVector(vv, aw * pl2).addScaledVector(fa, -aw * pl2 * dd); } const lb = pb.length();
        if (pa.lengthSq() > 1e-6 && lb > 1e-6) {
          pa.normalize(); pb.multiplyScalar(1 / lb); const ang = atan2(fa.dot(wl.crossVectors(pa, pb)), pa.dot(pb));
          this.rollApplied[i] = ang;
          if (abs(ang) > 1e-4) {
            _q2.setFromAxisAngle(fa, ang).multiply(_q); // new world quaternion
            _pq.setFromRotationMatrix(el.parent.matrixWorld).invert(); el.quaternion.copy(_pq).multiply(_q2); el.updateMatrix(); el.matrixWorld.multiplyMatrices(el.parent.matrixWorld, el.matrix);
          }
        }
      }
      for (const c of el.children) c.updateMatrixWorld(true);
      el.getWorldQuaternion(_q); this.palmN[i].set(-sgn, 0, 0).applyQuaternion(_q).normalize(); this.palmC[i].copy(this.hand[i]).addScaledVector(this.palmN[i], 0.4 * P.handR);
      if (this.spec.sticks) { const sd2 = p.stick[i]; if (sd2) aimBone(b['stk' + s], sd2[0], sd2[1], sd2[2], 0, 1, 0); else { b['stk' + s].quaternion.identity(); b['stk' + s].updateMatrix(); b['stk' + s].matrixWorld.multiplyMatrices(el.matrixWorld, b['stk' + s].matrix); } }
    }
    // face (same as v1)
    const F = this.face; F.eyeG.scale.y = 1 - 0.93 * p.blink; const gr = F.er * 0.34; F.pupG.position.set(p.gx * gr, p.gy * gr * 0.8, 0);
    const o = p.open; F.mouthOpen.visible = o > 0.04; F.mouthOpen.scale.y = max(0.01, o * 0.95); F.mouth.visible = o < 0.6; const sm = max(0.25, p.smile + o * 0.3); F.mouth.scale.set(0.9 + 0.22 * sm, 0.45 + 0.7 * sm, 1);
    F.mouthOpen.scale.x = 0.8 + 0.35 * sm;
    b.head.getWorldQuaternion(_q); this.headFwd.set(0, 0, 1).applyQuaternion(_q);
  }
}
