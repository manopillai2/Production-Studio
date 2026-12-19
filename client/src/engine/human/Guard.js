// Arm guard: after an arm is solved, the hand, the fingers and the forearm (with its sleeve) are tested against
//   - the person's OWN torso: a few hundred skinned vertices of the torso and the garments over it, measured live, so a bent
//     spine, a lean or a breath moves the surface the arm must stay off (the outline in Manger58Hands is a bind-pose ellipse);
//   - the stage's solids: guard boxes/ellipsoids given by the stage (a manger, the hay, a laid baby ...), with a clearance.
// It returns a wrist move (hand points) and an elbow push (forearm points); HumanBody re-solves the arm with the hand's world
// facing kept. Used while BAKING the arms (memory-free, pure per frame): the baked arms carry the result, so pose(t) stays pure.
import { Vector3, Quaternion } from 'three';
import { max, min } from './util.js';
import { clampReach, LIMITS } from './Limits.js';
const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const FINGERS = ['Index', 'Middle', 'Ring', 'Pinky'];

export class ArmGuard {
  /** A: actor. o: { samples (torso vertex count, default 420), margin (m, default 0.012) } */
  constructor(A, o = {}) {
    this.A = A; this.margin = o.margin ?? 0.016; const torso = /^(Hips|Spine|Spine1|Spine2|LeftUpLeg|RightUpLeg|Robe\w*|Cloak\w*)$/; /* the garments over the torso count, whichever bones skin them (v3 layer fix: the cloak rides the Robe* bones) */ const skip = /sleeve|hand|head|hair|beard|lash|brow|eye|mouth|teeth|tongue|veil/i;
    const cand = []; const forearm = { Left: [], Right: [] }; const p = V();
    A.holder.updateMatrixWorld(true);
    A.obj.traverse((o2) => {
      if (!o2.isSkinnedMesh) return; const g = o2.geometry; const P = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight; const names = o2.skeleton.bones.map((b) => b.name);
      for (let i = 0; i < P.count; i++) {
        let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j; const bn = names[si.getComponent(i, k)];
        if (torso.test(bn) && !skip.test(o2.name)) cand.push([o2, i]);
        const fa = /^(Left|Right)ForeArm/.exec(bn); if (fa) { o2.getVertexPosition(i, p); p.applyMatrix4(o2.matrixWorld); forearm[fa[1]].push(p.clone()); }
      }
    });
    // even spread: a fixed stride through the candidates (deterministic)
    const n = min(o.samples ?? 800, cand.length); const stride = cand.length / max(1, n); this.samples = []; for (let i = 0; i < n; i++) this.samples.push(cand[Math.floor(i * stride)]);
    // sleeve radius about the forearm axis at bind (90th percentile), per side
    this.sleeve = {};
    for (const s of ['Left', 'Right']) {
      const a = A.pos(`${s}ForeArm`), b = A.pos(`${s}Hand`); const ab = b.clone().sub(a); const L2 = max(1e-6, ab.lengthSq());
      const r = forearm[s].map((q) => { const u = Math.max(0, Math.min(1, q.clone().sub(a).dot(ab) / L2)); return q.distanceTo(a.clone().addScaledVector(ab, u)); }).sort((x, y) => x - y);
      this.sleeve[s] = r.length ? r[Math.floor(r.length * 0.9)] : 0.045;
    }
    this.pts = this.samples.map(() => V());
  }
  /** skinned world positions of the torso samples now */
  torso() { const p = V(); this.samples.forEach(([o2, i], k) => { o2.getVertexPosition(i, p); this.pts[k].copy(p).applyMatrix4(o2.matrixWorld); }); return this.pts; }
  /** spine axis points (Hips .. Neck) for the outward normals */
  axis() { const A = this.A; return ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck'].filter((b) => A.b[b]).map((b) => A.pos(b)); }
  /** the probe points of one arm: [{p, r, part: 'hand'|'forearm', f (0..1 along the forearm)}] */
  probes(side) {
    const A = this.A; const out = []; const el = A.pos(`${side}ForeArm`), wr = A.pos(`${side}Hand`); const rs = this.sleeve[side];
    for (const f of [0.35, 0.6, 0.85, 1.0]) out.push({ p: el.clone().lerp(wr, f), r: rs * (1 - 0.25 * f), part: 'forearm', f }); // 1.0: the sleeve cuff over the wrist
    { const sh = A.pos(`${side}Arm`); for (const f of [0.55, 0.85]) out.push({ p: sh.clone().lerp(el, f), r: rs * 1.1, part: 'upper', f }); } // the upper arm: stage solids only (it always meets the torso at the armpit)
    out.push({ p: wr, r: 0.022, part: 'hand' });
    for (const F of FINGERS) {
      const b1 = A.b[`${side}Hand${F}1`], b2 = A.b[`${side}Hand${F}2`], b3 = A.b[`${side}Hand${F}3`]; if (!b1) continue;
      const p1 = A.pos(`${side}Hand${F}1`); out.push({ p: p1, r: 0.014, part: 'hand' });
      if (b3) { const p3 = A.pos(`${side}Hand${F}3`); out.push({ p: p3, r: 0.01, part: 'hand' }); if (b2) { const p2 = A.pos(`${side}Hand${F}2`); out.push({ p: p3.clone().add(p3.clone().sub(p2).multiplyScalar(1.25)), r: 0.009, part: "hand" }); out.push({ p: p3.clone().add(p3.clone().sub(p2).multiplyScalar(0.6)), r: 0.011, part: "hand" }); } }
    }
    if (A.b[`${side}HandThumb3`]) out.push({ p: A.pos(`${side}HandThumb3`), r: 0.011, part: 'hand' });
    return out;
  }
  /** own-torso penetration of the probes: { hand: Vector3 (wrist move), elbow: number (worst forearm depth), dir: Vector3 } */
  torsoPen(side, probes, torsoW = 1, extra = 0) {
    const res = { hand: V(), elbow: 0, dir: V() }; if (torsoW <= 1e-3) return res;
    const T = this.torso(); const ax = this.axis(); const n = V(), c = V(), d = V();
    for (const q of probes) {
      if (q.part === 'upper') continue;
      // nearest sample
      let best = -1, bd = 1e9; for (let k = 0; k < T.length; k++) { const dd = T[k].distanceToSquared(q.p); if (dd < bd) { bd = dd; best = k; } }
      if (best < 0 || bd > (q.r + 0.08) ** 2) continue; const s = T[best];
      // outward normal: from the spine axis to the sample, horizontal-ish
      let ad = 1e9; for (let i = 1; i < ax.length; i++) { const a = ax[i - 1], b = ax[i]; const ab = b.clone().sub(a); const u = Math.max(0, Math.min(1, s.clone().sub(a).dot(ab) / max(1e-6, ab.lengthSq()))); const cc = a.clone().addScaledVector(ab, u); const dist = cc.distanceToSquared(s); if (dist < ad) { ad = dist; c.copy(cc); } }
      n.copy(s).sub(c); if (n.lengthSq() < 1e-8) continue; n.normalize();
      const depth = (q.r + this.margin + extra - d.copy(q.p).sub(s).dot(n)) * torsoW; if (depth <= 0) continue;
      if (q.part === 'hand') { const mv = n.clone().multiplyScalar(depth); if (mv.lengthSq() > res.hand.lengthSq()) res.hand.copy(mv); }
      else if (depth > res.elbow) { res.elbow = depth; res.dir.copy(n); }
    }
    return res;
  }
  /** stage solids: solids = [{ kind:'box', x0,x1,y0,y1,z0,z1, clear, hands?:bool, forearm?:bool, w } | { kind:'ell', c, r: Vector3, clear, w }] */
  solidPen(side, probes, solids) {
    const res = { hand: V(), elbow: 0, dir: V() }; if (!solids?.length) return res; const g = V();
    for (const S of solids) {
      if (!(S.w > 1e-3)) continue;
      for (const q of probes) {
        if (q.part === 'hand' && S.hands === false) continue; if (q.part !== 'hand' && S.forearm === false) continue;
        const r = q.r + (S.clear ?? 0.015); let depth = 0;
        if (S.kind === 'box') {
          const p = q.p; if (!(p.x > S.x0 - r && p.x < S.x1 + r && p.z > S.z0 - r && p.z < S.z1 + r && p.y < S.y1 + r && p.y > (S.y0 ?? -9))) continue;
          // exit: up if the point is above the box's upper part, else out through the nearest side face (horizontal)
          const up = S.y1 + r - p.y; const sides = [[p.x - (S.x0 - r), V(-1, 0, 0)], [(S.x1 + r) - p.x, V(1, 0, 0)], [p.z - (S.z0 - r), V(0, 0, -1)], [(S.z1 + r) - p.z, V(0, 0, 1)]].sort((a, b) => a[0] - b[0])[0];
          if (up <= sides[0] * 1.6 || p.y > S.y1 - (S.upBand ?? 0.06)) { depth = up; g.set(0, 1, 0); } else { depth = sides[0]; g.copy(sides[1]); }
        } else {
          const R = S.r.clone().addScalar(r); const l = S.inv ? q.p.clone().applyMatrix4(S.inv).sub(S.c) : q.p.clone().sub(S.c); /* S.inv: an ellipsoid in a moving frame (world -> local) */ const u = V(l.x / R.x, l.y / R.y, l.z / R.z); const L = u.length(); if (L >= 1) continue;
          g.set(u.x / R.x, u.y / R.y, u.z / R.z); if (g.lengthSq() < 1e-10) g.set(0, 1, 0); if (S.mw) g.transformDirection(S.mw); g.normalize(); depth = (1 - L) * min(R.x, R.y, R.z);
        }
        depth *= S.w; if (depth <= 0) continue;
        if (q.part === 'hand') { const mv = g.clone().multiplyScalar(depth); if (mv.lengthSq() > res.hand.lengthSq()) res.hand.copy(mv); }
        else if (depth > res.elbow) { res.elbow = depth; res.dir.copy(g); }
      }
    }
    return res;
  }
}

/** re-solve one arm so the guard is satisfied: the wrist moves by the hand push, the elbow turns away from the forearm push,
 *  the hand keeps its world facing. Returns the total wrist move (m). elbowDir: (A, side) -> unit vector or null */
export function guardArm(A, side, m, G, o) {
  let moved = 0;
  for (let it = 0; it < (o.iterations ?? 4); it++) {
    const probes = G.probes(side);
    const a = G.torsoPen(side, probes, o.torsoW ?? 1, o.extraMargin || 0); const b = G.solidPen(side, probes, o.solids); /* torsoW 0 skips the skinned torso (cheap pass) */
    const hand = a.hand.lengthSq() > b.hand.lengthSq() ? a.hand : b.hand; if (a.hand.lengthSq() > 1e-10 && b.hand.lengthSq() > 1e-10) hand.copy(a.hand).add(b.hand);
    const el = a.elbow > b.elbow ? a : b; const elbow = el.elbow;
    if (hand.length() < 0.002 && elbow < 0.002) break;
    const wr = A.pos(`${side}Hand`); const target = clampReach(A, side, wr.clone().add(hand).addScaledVector(el.dir, elbow * 0.6), o.minFlex ?? LIMITS.elbow.min); // never a straight arm
    const pole = (o.elbowDir(A, side) || A.dir(m, -1, -0.3)).clone();
    if (elbow > 0) pole.addScaledVector(el.dir, min(0.8, elbow / 0.03)).normalize(); /* a bounded turn: a stronger push flipped the elbow from frame to frame */
    const hb = A.b[`${side}Hand`]; const hw = hb.getWorldQuaternion(new Quaternion());
    A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, target, pole);
    hb.quaternion.copy(hb.parent.getWorldQuaternion(new Quaternion()).invert().multiply(hw)); hb.updateMatrixWorld(true);
    moved += hand.length();
  }
  return moved;
}
