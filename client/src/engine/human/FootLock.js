// Human Motion System: foot lock with heel/toe roll (ROOT-CAUSES.md 3.2, 3.4). A planted foot's contact point does not move:
// flat = the sole under the ankle, heel-off = the toe ball (roll > 0, the ankle swings up about it), heel strike = the heel (roll < 0).
// The leg is solved with two-bone IK toward the rolled ankle, the knee bends forward only (legPole), the foot takes the roll about its
// own lateral axis and its own yaw, and the toe stays flat on the ground while the heel is up.
import { Quaternion, Vector3 } from 'three';
import { legPole } from '../Nick12Hands.js';
import { clamp, lerp, sin, cos } from './util.js';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const Y = V(0, 1, 0), X = V(1, 0, 0);

/** foot sizes from the bind pose (holder frame): ankle height over the sole, toe ball ahead of the ankle, heel behind it */
export function footGeometry(A) {
  const P = A.restPos; const ankleH = P.LeftFoot.y - (A.soleY ?? 0);
  const toeZ = P.LeftToeBase ? Math.max(0.02, P.LeftToeBase.z - P.LeftFoot.z) : ankleH * 0.9;
  const toeH = P.LeftToeBase ? Math.max(0, P.LeftToeBase.y - (A.soleY ?? 0)) : 0;
  return { ankleH, toeZ, toeH, heelZ: -Math.max(0.025, ankleH * 0.6) };
}

/** the foot's outline measured on the skinned meshes at bind (vertices under 6 cm whose main bone is the left foot or toe):
 *  { w: width, heel: back edge z, toe: front edge z } relative to the ankle. Resets the pose (call at create only). */
export function measureFeet(A) {
  A.place(new Vector3(), 0); let x0 = 9, x1 = -9, z0 = 9, z1 = -9; const p = new Vector3(); const ank = A.restPos.LeftFoot;
  A.obj.traverse((o) => {
    if (!o.isSkinnedMesh) return; const g = o.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight; const names = o.skeleton.bones.map((b) => b.name);
    for (let i = 0; i < g.attributes.position.count; i++) {
      let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j; if (!/^Left(Foot|ToeBase)/.test(names[si.getComponent(i, k)])) continue;
      o.getVertexPosition(i, p); p.applyMatrix4(o.matrixWorld); A.holder.worldToLocal(p); if (p.y > 0.06) continue;
      x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z);
    }
  });
  return x1 > x0 ? { w: x1 - x0, heel: z0 - ank.z, toe: z1 - ank.z, inner: x0 - ank.x } : null;
}
/** world ankle position for a foot state {x, z, yaw, lift, roll} standing on ground height gy */
export function ankleOf(f, g, gy, out = V(), slope = 0) {
  const fx = sin(f.yaw), fz = cos(f.yaw); const sy = gy + f.lift; const r = f.roll || 0;
  if (Math.abs(r) < 1e-5 && Math.abs(slope) < 1e-5) return out.set(f.x, sy + g.ankleH, f.z);
  // the pivot (toe joint for heel-off, heel for heel strike, the ankle's ground point when flat) lies on the slope line through (x, gy)
  const d = r > 1e-5 ? g.toeZ : r < -1e-5 ? g.heelZ : 0; const h = r > 1e-5 ? g.toeH || 0 : 0;
  const cs = cos(slope), ss = sin(slope); const px = d * cs, py = -d * ss; // pivot along the slope (toe lower for slope > 0)
  const a = r + slope; const c = cos(a), s = sin(a); const pf = -d, pu = g.ankleH - h; // ankle relative to the pivot in the foot's (forward, up)
  const nf = pf * c + pu * s, nu = -pf * s + pu * c;
  return out.set(f.x + fx * (px + nf), sy + py + h * cs + nu, f.z + fz * (px + nf));
}
/** the ground under a foot as a line from heel to toe joint: the height at the ankle on that line and the slope pitch
 *  (positive = toe lower). A planted foot lies along the slope (heel and ball both on the ground), it does not rest flat on a high point. */
export function footRest(f, g, ground) {
  const fx = sin(f.yaw), fz = cos(f.yaw); const gh = ground(f.x + fx * g.heelZ, f.z + fz * g.heelZ), gt = ground(f.x + fx * g.toeZ, f.z + fz * g.toeZ);
  const L = g.toeZ - g.heelZ; return { gy: gh + (gt - gh) * (-g.heelZ / L), slope: Math.atan2(gh - gt, L) };
}
/** kept for callers that only need a height: the ground at the ankle on the heel-toe line */
export function footGround(f, g, ground) { return footRest(f, g, ground).gy; }
/** the contact point that must stay still while planted (for checks) */
export function contactOf(f, g, gy) { const r = f.roll || 0; const d = r > 1e-5 ? g.toeZ : r < -1e-5 ? g.heelZ : 0; return V(f.x + sin(f.yaw) * d, gy + f.lift, f.z + cos(f.yaw) * d); } // (heel-off: the toe joint's ground point)

const _q = new Quaternion(), _p = new Quaternion(), _y = new Quaternion(), _x = new Quaternion();
function orient(A, name, yaw, pitch) {
  const bone = A.b[name]; if (!bone) return;
  _y.setFromAxisAngle(Y, yaw); _x.setFromAxisAngle(X, pitch);
  _q.copy(_y).multiply(_x).multiply(A.restQ[name]);
  bone.parent.getWorldQuaternion(_p); bone.quaternion.copy(_p.invert().multiply(_q)); bone.updateMatrixWorld(true);
}

/** pose one leg: f = foot state, gy = ground height under it, clr = the swing clearance (for the toe blend); returns the ankle target */
export function solveLeg(A, side, m, f, g, gy, clr = 0.04, slope = 0) {
  const sl0 = f.planted ? slope : slope * (1 - clamp(f.lift / (0.35 * clr)));
  const ankle = ankleOf(f, g, gy, V(), sl0);
  const hip = A.pos(`${side}UpLeg`);
  A.ik(`${side}UpLeg`, `${side}Leg`, `${side}Foot`, ankle, legPole(A, m, hip, ankle, 0));
  const sl = sl0; // lifted feet level out
  orient(A, `${side}Foot`, f.yaw, (f.roll || 0) + sl);
  const r = f.roll || 0; const w = f.planted ? 1 : 1 - clamp(f.lift / (0.35 * clr));
  const toe = r > 0 ? r * (1 - w) : r; // heel up on a planted foot: the toe stays flat (the foot turns about the toe joint)
  orient(A, `${side}ToeBase`, f.yaw, toe + sl);
  return ankle;
}
