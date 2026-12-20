// Episode 66: the carried things (lantern, tie-loop, Ama's basket, the fleece) and the hand work on them, plus the seated smoothing
// stroke, the donkey's stroke and the baby in Mary's arms. A held set prop is flagged userData.held so the set leaves it alone.
import * as THREE from 'three';
import { place } from './Silent66Hands.js';
import { tieLoop } from './motion/v2/skills/tieloop66.js';
import { fleeceLay } from './motion/v2/skills/fleece66.js';
import { smoothStroke } from './motion/v2/skills/smooth66.js';

const { sin, max, min, PI } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const win = (t, a, b, i = 0.4, o = 0.5) => mj((t - a) / i) * (1 - mj((t - b) / o));
const fwd = (A) => A.dir(0, 0, 1); const left = (A) => A.dir(1, 0, 0);

const SHELF = V(-1.3, 0.95, -2.75); const HOOK = V(1.52, 0.968, -2.4);
const BASKET_CAMP = V(15.75, 3.0, -23.35); const BASKET_DOWN = V(-2.9, 0, 0.62);
const FLEECE_ON = V(-2.05, 0.475, 0.72); const LOOP = V(1.55, 1.05, 2.35);

/** torso bends that a job needs to reach (before the hands) */
export function reachBends(C, t) {
  const { actors: A } = C;
  const bend = (who, pitch, roll = 0) => { if (!pitch && !roll) return; const a = A[who]; a.turn('Spine', pitch * 0.45, 0, roll * 0.45); a.turn('Spine1', pitch * 0.35, 0, roll * 0.35); a.turn('Spine2', pitch * 0.2, 0, roll * 0.2); a.turn('Neck', -pitch * 0.4, 0, -roll * 0.5); a.holder.updateMatrixWorld(true); };
  const D = PI / 180;
  bend('joseph', 30 * D * win(t, 29.8, 35.4, 1.0, 0.9));
  bend('ama', 43 * D * win(t, 130.6, 132.6, 1.0, 0.8));
  bend('mary', 40 * D * win(t, 132.9, 134.0, 0.6, 0.8), 30 * D * win(t, 132.9, 134.0, 0.6, 0.8)); // toward the basket on her right
}

/** run all the carrying and the special hand work; moves the set's props. returns notes for the checks */
export function propsAndWork(C, t) {
  const { actors: A, set } = C; const P = set.props; const out = { lantern: null, fleece: null };
  // ---------------- the lantern: off the shelf 3.0-4.4, carried to J1, hung 9.6-10.8 with two hands
  { const J = A.joseph; const L = P.lantern; const held = t >= 3.0 && t < 10.8; L.userData.held = held;
    const k = win(t, 2.4, 10.9, 0.6, 0.7);
    if (held) {
      const carry = J.pos('Spine').addScaledVector(fwd(J), 0.3).add(V(0, -0.02, 0));
      const p = SHELF.clone().lerp(carry, mj((t - 3.0) / 1.4)); p.lerp(HOOK, mj((t - 9.3) / 1.5)); L.position.copy(p); L.updateMatrixWorld(true);
    }
    if (k > 1e-3) { const base = held ? L.position : t < 3 ? SHELF : HOOK; place(J, [['Left', 1], ['Right', -1]].map(([side, m]) => ({ side, p: base.clone().add(V(0, 0.11, 0)).addScaledVector(left(J), m * 0.095), n: left(J).multiplyScalar(-m), f: fwd(J).add(V(0, 0.15, 0)).normalize(), curl: 0.35 })), k, 0.45); }
    out.lantern = held ? L.position.clone() : null;
  }
  // ---------------- Joseph strokes Hazel's neck, 30.2-35.6
  { const k = win(t, 30.0, 35.2, 0.8, 0.8); if (k > 1e-3) { const J = A.joseph; const n = C.animals.donkey.neckPoint(); const u = sin(2 * PI * (t - 30) / 2.4); const along = C.animals.donkey.headPoint().sub(n).setY(0).normalize();
    place(J, [{ side: 'Right', p: n.clone().addScaledVector(along, 0.07 * u), n: V(0, -1, 0), f: along.clone().multiplyScalar(-1), curl: 0.15 }], k, 0.3); out.stroke = n; } }
  // ---------------- the tie-loop: Joseph lifts it 103.5 and holds it while they come in
  { const J = A.joseph; const loop = P.awningLoop; const T = tieLoop(J, LOOP, t); if (loop) loop.position.set(LOOP.x, LOOP.y + T.lift, LOOP.z);
    if (T.k > 1e-3) place(J, [{ side: T.side, ...T.goal, curl: T.curl }], T.k, 0.3); }
  // ---------------- Ama's basket and the folded fleece
  { const a = A.ama; const B = P.amaBasket; const F = P.fleece; B.userData.held = true; F.userData.held = true;
    const chest = () => a.pos('Spine1').addScaledVector(fwd(a), 0.19).add(V(0, -0.05, 0));
    // the basket: by her on the grass, lifted 80.3-82.0, carried at her front, set down beside her mark before she takes the cloth out
    const up = mj((t - 80.3) / 1.7), down = mj((t - 129.3) / 0.8);
    const carried = chest(); const bp = t < 80.3 ? BASKET_CAMP.clone() : BASKET_CAMP.clone().lerp(carried, up).lerp(BASKET_DOWN, down); B.position.copy(bp); B.rotation.set(0, 0, 0);
    const kb = win(t, 80.3, 129.8, 0.8, 0.6);
    if (kb > 1e-3) place(a, [['Left', 1], ['Right', -1]].map(([side, m]) => ({ side, p: bp.clone().add(V(0, 0.07, 0)).addScaledVector(left(a), m * 0.135), n: left(a).multiplyScalar(-m), f: fwd(a), curl: 0.35 })), kb, 0.3);
    // the fleece: rides in the basket, comes out on her two palms 128.6-129.3, is laid 130.6-131.8, she rests on it and lets go by 133.2
    const inBasket = bp.clone().add(V(0, 0.095, 0)); const onHands = chest().add(V(0, 0.01, 0)).addScaledVector(fwd(a), 0.02);
    if (t < 130.6) {
      const take = mj((t - 129.45) / 0.9); F.position.copy(inBasket.lerp(onHands, take)); F.rotation.set(0, take * PI / 2 + (1 - take) * 0.2, 0); F.scale.setScalar(0.62 + 0.38 * take);
      const kf = mj((t - 129.45) / 0.6); if (kf > 1e-3) { const ax = V(Math.cos(F.rotation.y), 0, -Math.sin(F.rotation.y)).multiplyScalar(0.17 * F.scale.x); const l = a.pos('LeftArm'); const e = [F.position.clone().add(ax), F.position.clone().sub(ax)]; if (e[0].distanceTo(l) > e[1].distanceTo(l)) e.reverse();
        place(a, [['Left', 0], ['Right', 1]].map(([side, i]) => ({ side, p: e[i].add(V(0, -0.008, 0)), n: V(0, 1, 0), f: fwd(a), curl: 0.1 })), kf, 0.3); }
    } else {
      const from = V(FLEECE_ON.x - 0.24, 0.6, FLEECE_ON.z - 0.1); const start = onHands.clone().lerp(from, mj((t - 130.6) / 0.5));
      const Fl = fleeceLay(a, t, { from: start, to: FLEECE_ON }); F.scale.setScalar(1); F.position.copy(Fl.held ? Fl.pos : FLEECE_ON); F.rotation.set(0, Fl.yaw, 0);
      if (Fl.k > 1e-3) place(a, [['Left'], ['Right']].map(([side]) => ({ side, ...Fl.hands[side], curl: 0.1 })), Fl.k, 0.3);
      out.fleece = Fl;
    }
    B.updateMatrixWorld(true); F.updateMatrixWorld(true);
  }
  // ---------------- Mary smooths the fleece once
  { const m = A.mary; const S = smoothStroke(m, V(-2.19, 0.515, 0.53), V(-2.14, 0.515, 0.59), t); if (S.k > 1e-3) { place(m, [{ side: S.side, ...S.goal, curl: S.curl }], S.k, 0.2); out.smooth = S; } }
  return out;
}

// ------------------------------------------------------------------ the baby: in her arms in Act 1, in the basket from the path cut on
export const IN_ARMS = 86.0;
export function babyPlace(C, t) {
  const { actors: A, baby } = C; const q = new THREE.Quaternion(); const pos = V();
  if (t < IN_ARMS) {
    const M = A.mary; const spine = M.pos('Spine2'); const sh = (M.pos('LeftArm').y + M.pos('RightArm').y) / 2;
    pos.copy(spine).addScaledVector(M.dir(0, 0, 1), 0.19).addScaledVector(M.dir(1, 0, 0), 0.04); pos.y = sh - 0.22 + 0.006 * sin(2 * PI * 0.25 * t);
    const yaw = M.holder.rotation.y; // his head on her right arm: the south side, so her looking down at him still shows her face to the lenses
    q.setFromEuler(new THREE.Euler(0.6, yaw, -0.24, 'YXZ'));
  } else {
    // head to the north (z 0.18), face rolled 35 deg to the mouth side
    pos.set(-2.05, 0.372, 0.45); q.setFromEuler(new THREE.Euler(-0.55, -PI / 2, -0.06, 'YXZ'));
  }
  baby.group.position.copy(pos); baby.group.quaternion.copy(q); baby.group.updateMatrixWorld(true);
}
/** Mary's two arms under him (left under head and shoulders, right under his seat) */
export function cradle(C, t) {
  if (t >= IN_ARMS) return; const M = C.actors.mary; const g = C.baby.group;
  place(M, [['Right', -0.2, -1], ['Left', 0.12, 1]].map(([side, x, m]) => ({ side, p: g.localToWorld(V(x, -0.008, -0.01)), n: V(0, 1, 0).applyQuaternion(g.quaternion), f: V(0.35 * m, 0, 1).applyQuaternion(g.quaternion).normalize(), curl: 0.3 })), 1, 0.35);
}
