// Episode 66 v3: the new skinned baby (episode-66-cast/k/baby.glb, a copy of ep 65's baby65b; see ep65 v2/chars/CAST.md), driven by the
// same ep 66 states (babyState). Same method surface as Silent66Baby (group, headPoint, set), so v1/v2 code is untouched.
// The GLB rests with the arms out: a pose is always applied. Pure in song time.
import * as THREE from 'three';
import DATA from './silent66-baby.json' with { type: 'json' };

const { max, min, sin, PI } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const HEAD = V(-0.212, 0.074, 0);

export class Silent66BabyK {
  constructor(model) {
    this.group = new THREE.Group(); this.group.name = 'silent66_babyRoot'; this.group.add(model);
    this.b = {}; this.morphs = [];
    model.traverse((o) => {
      if (o.isBone) this.b[o.name] = o;
      if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false;
      o.receiveShadow = !(o.morphTargetDictionary || /HeadSkin|Eye_|Lid|Brow|mouth_/i.test(o.name));
      for (const m of [].concat(o.material)) if (m) m.metalness = 0;
      if (o.morphTargetDictionary) this.morphs.push(o);
    });
    this.base = Object.fromEntries(Object.entries(this.b).map(([k, o]) => [k, o.quaternion.clone()]));
    this.pose4 = {}; for (const [n, P] of Object.entries(DATA.poses)) this.pose4[n] = Object.fromEntries(Object.entries(P).map(([k, q]) => [k, Q().fromArray(q)]));
    this.axis = Object.fromEntries(Object.entries(DATA.finger_curl_axis_local).map(([k, a]) => [k, V(...a).normalize()]));
  }
  /** face point in the world (for gazes and cameras) */
  headPoint() { this.group.updateMatrixWorld(true); return this.group.localToWorld(V(HEAD.x, HEAD.y + 0.04, HEAD.z)); }
  morph(name, v) { for (const m of this.morphs) { const i = m.morphTargetDictionary[name]; if (i !== undefined) m.morphTargetInfluences[i] = clamp(v); } }
  /** turn a bone about an axis given in the baby's own frame */
  turnBone(name, axis, angle) { const b = this.b[name]; if (!b || !angle) return; const ax = axis.clone().applyQuaternion(this.group.getWorldQuaternion(Q())).applyQuaternion(b.parent.getWorldQuaternion(Q()).invert()); b.quaternion.premultiply(Q().setFromAxisAngle(ax, angle)); }
  set(S, lookAt) {
    const t = S.t || 0; const eyes = clamp(S.eyes); const shut = clamp(1 - eyes / 0.45); const asleep = shut; const hand = clamp(S.hand || 0); const hand2 = clamp(S.hand2 || 0); // hand2: the left hand joins (two-hand wave)
    for (const [k, b] of Object.entries(this.b)) b.quaternion.copy(this.base[k]);
    const P = this.pose4;
    for (const [k, rest] of Object.entries(P.rest)) {
      const b = this.b[k]; if (!b) continue; const q = rest.clone();
      if (asleep > 0.001 && P.sleep[k]) q.slerp(P.sleep[k], asleep * (1 - (k.startsWith('Left') ? hand2 : hand)));
      if (hand > 0.001 && k.startsWith('Right') && P.waveUp[k]) q.slerp(P.waveUp[k], hand);
      if (hand2 > 0.001 && k.startsWith('Left') && P.waveUp[k]) q.slerp(P.waveUp[k], hand2);
      b.quaternion.copy(q);
    }
    this.group.updateMatrixWorld(true);
    this.turnBone('RightForeArm', V(0, 1, 0), 0.4 * hand * sin(2 * PI * 1.6 * t)); this.turnBone('LeftForeArm', V(0, 1, 0), -0.4 * hand2 * sin(2 * PI * 1.6 * t + 0.8));
    for (const side of ['Left', 'Right']) {
      const w = side === 'Right' ? hand : hand2; const curl = 0.5 * w * (0.5 + 0.5 * sin(2 * PI * 1.1 * t)) + 0.14 * (1 - w) * (0.5 + 0.5 * sin(t * 1.7 + (side === 'Left' ? 0 : 2.1))) * (1 - asleep);
      for (const f of ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky']) for (const j of [1, 2]) { const k = `${side}${f}${j}`; if (this.b[k] && this.axis[k]) this.b[k].quaternion.multiply(Q().setFromAxisAngle(this.axis[k], curl)); }
    }
    this.group.updateMatrixWorld(true);
    this.turnBone('Head', V(1, 0, 0), S.turn || 0);
    this.turnBone('Kick', V(0, 0, 1), (S.kick || 0) * 0.09 * (0.6 + 0.4 * sin(t * 9)));
    const yawn = clamp(S.yawn || 0); const happy = clamp((S.smile - 0.75) * 4) * (1 - yawn) * (eyes > 0.5 ? 1 : 0);
    this.morph('eyeBlinkL', shut * (1 - happy)); this.morph('eyeBlinkR', shut * (1 - happy)); this.morph('happyArc', 0.5 * happy);
    this.morph('sleepyHalf', happy > 0.01 ? 0 : clamp((0.9 - eyes) / 0.45) * (1 - shut));
    this.morph('smile', clamp(S.smile) * (1 - happy) * (1 - yawn)); this.morph('openSmile', happy);
    this.morph('coo', (S.coo || 0) * (1 - yawn)); this.morph('yawn', yawn); this.morph('pout', (S.pout || 0) * (1 - yawn)); this.morph('suck', 0); this.morph('browUp', S.brow || 0); this.morph('breathe', S.breathe || 0);
    let lr = 0, ud = 0; if (lookAt && eyes > 0.3) { const d = this.group.worldToLocal(lookAt.clone()).sub(HEAD).normalize(); ud = clamp(-d.x, -1, 1) * 0.8; lr = clamp(-d.z, -1, 1) * 0.8; }
    this.morph('eyeLookLeft', max(0, lr)); this.morph('eyeLookRight', max(0, -lr)); this.morph('eyeLookUp', max(0, ud)); this.morph('eyeLookDown', max(0, -ud));
    this.group.updateMatrixWorld(true);
  }
}
