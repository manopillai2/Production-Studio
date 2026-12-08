// Episode 45: posing for the locally built cartoon characters (our own Blender builder; Mixamo-style bone names).
// Every frame starts from the bind pose; legs and arms are solved with two-bone IK; faces are shape keys.
import * as THREE from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';

const { PI, sin, min, max, acos, cos, sqrt } = Math;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));

export class Actor {
  static async load(url, name) {
    const g = await loadGLTF(url);
    return new Actor(clone(g.scene), name);
  }

  constructor(obj, name) {
    this.name = name; this.holder = new THREE.Group(); this.holder.name = name; this.holder.add(obj); this.obj = obj;
    this.b = {}; this.rest = []; this.morphs = [];
    obj.traverse((o) => {
      if (o.isBone) { this.b[o.name] = o; this.rest.push([o, o.quaternion.clone(), o.position.clone()]); }
      if (o.isMesh) { o.castShadow = true; o.receiveShadow = !o.morphTargetDictionary; o.frustumCulled = false; if (o.morphTargetDictionary) this.morphs.push(o); }
    });
    this.holder.updateMatrixWorld(true);
    this.quad = !!this.b.FrontLegL;
    this.restPos = Object.fromEntries(Object.entries(this.b).map(([k, bone]) => [k, bone.getWorldPosition(V())]));
    this.restQ = Object.fromEntries(Object.entries(this.b).map(([k, bone]) => [k, bone.getWorldQuaternion(Q())]));
    this.H = new THREE.Box3().setFromObject(obj).max.y;
  }

  reset() { for (const [o, q, p] of this.rest) { o.quaternion.copy(q); o.position.copy(p); } }

  place(p, heading, pitch = 0, scale = 1) {
    this.reset();
    this.holder.position.copy(p); this.holder.rotation.set(pitch, heading, 0, 'YXZ'); this.holder.scale.setScalar(scale);
    this.holder.updateMatrixWorld(true);
    this.hq = this.holder.getWorldQuaternion(Q());
  }

  /** a point given in the character's own frame (x = its left, y up, z front) */
  local(x, y, z) { return V(x, y, z).applyMatrix4(this.holder.matrixWorld); }
  dir(x, y, z) { return V(x, y, z).applyQuaternion(this.hq).normalize(); }
  pos(name) { return this.b[name].getWorldPosition(V()); }

  shift(name, x, y, z) { // move a bone by a vector given in the character frame
    const bone = this.b[name]; const w = bone.getWorldPosition(V()).add(V(x, y, z).multiplyScalar(this.holder.scale.x).applyQuaternion(this.hq));
    bone.position.copy(bone.parent.worldToLocal(w)); bone.updateMatrixWorld(true);
  }

  /** turn a bone by [pitch (down +), yaw (left +), roll] in the character's frame */
  turn(name, x = 0, y = 0, z = 0) {
    const bone = this.b[name]; if (!bone || (!x && !y && !z)) return;
    const d = Q().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
    const world = this.hq.clone().multiply(d).multiply(this.hq.clone().invert());
    this.worldTurn(bone, world);
  }

  worldTurn(bone, q) {
    const pq = bone.parent.getWorldQuaternion(Q()); const bq = bone.getWorldQuaternion(Q());
    bone.quaternion.copy(pq.invert().multiply(q.clone().multiply(bq))); bone.updateMatrixWorld(true);
  }

  aim(bone, child, target) {
    const p = bone.getWorldPosition(V()); const from = child.getWorldPosition(V()).sub(p).normalize(); const to = target.clone().sub(p).normalize();
    this.worldTurn(bone, Q().setFromUnitVectors(from, to));
  }

  /** two-bone IK: root - mid - end reach `target`, the middle joint bending toward `pole` */
  ik(rootN, midN, endN, target, pole) {
    const r = this.b[rootN]; const m = this.b[midN]; const e = this.b[endN];
    const R = r.getWorldPosition(V()); const M = m.getWorldPosition(V()); const E = e.getWorldPosition(V());
    const a = R.distanceTo(M); const b = M.distanceTo(E);
    const to = target.clone().sub(R); const d = clamp(to.length(), Math.abs(a - b) + 0.004, (a + b) * 0.998); const n = to.normalize();
    const side = pole.clone().addScaledVector(n, -pole.dot(n)).normalize();
    const ang = acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    const mid = R.clone().addScaledVector(n, a * cos(ang)).addScaledVector(side, a * sin(ang));
    this.aim(r, m, mid);
    this.aim(m, e, R.clone().addScaledVector(n, d));
  }

  /** keep a bone's bind orientation relative to the character (flat feet), with an optional extra pitch */
  level(name, pitch = 0) {
    const bone = this.b[name]; const want = this.hq.clone().multiply(Q().setFromAxisAngle(V(1, 0, 0), pitch)).multiply(this.restQ[name]);
    bone.quaternion.copy(bone.parent.getWorldQuaternion(Q()).invert().multiply(want)); bone.updateMatrixWorld(true);
  }

  /** head toward a world point, with limits; k = how much */
  look(target, k = 1) {
    if (!target || k <= 0) return;
    const head = this.b.Head; const p = head.getWorldPosition(V()); p.y += this.quad ? 0.08 * this.H : 0.18 * this.H;
    const d = target.clone().sub(p).applyQuaternion(this.hq.clone().invert());
    const raw = Math.atan2(d.x, d.z);
    k *= 1 - clamp((Math.abs(raw) - 1.7) / 1.1); // a target behind is let go smoothly, never flipped to the other shoulder
    k *= clamp((Math.hypot(d.x, d.z) - 0.12) / 0.4); // a target almost overhead or touching has no steady direction
    if (k <= 0) return;
    const yaw = clamp(raw, -1.0, 1.0) * k;
    const pitch = clamp(-Math.atan2(d.y, sqrt(d.x * d.x + d.z * d.z)), -0.5, 0.42) * k;
    // the part of the spine that is already turned counts too, so only the neck and head add the rest
    const cur = V(0, 0, 1).applyQuaternion(head.getWorldQuaternion(Q()).multiply(this.restQ.Head.clone().invert())).applyQuaternion(this.hq.clone().invert());
    const cy = Math.atan2(cur.x, cur.z); const cp = -Math.atan2(cur.y, sqrt(cur.x * cur.x + cur.z * cur.z));
    this.turn('Neck', (pitch - cp * k) * 0.35, (yaw - cy * k) * 0.4, 0);
    this.turn('Head', (pitch - cp * k) * 0.65, (yaw - cy * k) * 0.6, 0);
  }

  face(w) {
    for (const m of this.morphs) {
      const D = m.morphTargetDictionary; const I = m.morphTargetInfluences; I.fill(0);
      for (const [k, v] of Object.entries(w)) if (k in D && v > 0.001) I[D[k]] = min(1, v);
    }
  }

  headPoint() { const p = this.pos('Head'); p.y += (this.quad ? 0.12 : 0.2) * this.H; return p; }
}

/** blink, smile and mood as shape-key weights */
export function faceWeights(t, phase, { smile = 0.45, closed = 0, wide = 0, brow = 0, worry = 0, squint = 0, mouth = null } = {}) {
  const c = ((t + phase) % 3.7) - 0.09; const blink = Math.abs(c) < 0.09 ? 1 - Math.abs(c) / 0.09 : 0;
  const shut = max(closed, blink);
  const w = {
    eyeBlinkLeft: shut, eyeBlinkRight: shut,
    eyeSquintLeft: squint * (1 - shut), eyeSquintRight: squint * (1 - shut),
    eyeWideLeft: wide * (1 - shut), eyeWideRight: wide * (1 - shut),
    cheekSquintLeft: squint, cheekSquintRight: squint,
    browInnerUp: max(brow, worry), browOuterUpLeft: brow * 0.5, browOuterUpRight: brow * 0.5,
  };
  const talk = mouth ? Object.values(mouth).reduce((a, v) => max(a, v), 0) : 0;
  const s = smile * (1 - talk * 0.85) * (1 - worry);
  w.mouthSmileLeft = s; w.mouthSmileRight = s; w.mouthFrownLeft = worry * 0.35; w.mouthFrownRight = worry * 0.35;
  if (mouth) Object.assign(w, mouth);
  return w;
}

/** word-timed mouth shapes from the measured lyric words */
export function mouthTrack(lines) {
  const words = lines.flatMap((l) => l.words || []).sort((a, b) => a.start - b.start);
  const syl = [];
  words.forEach((w, i) => {
    const next = words[i + 1]?.start ?? w.end + 0.6;
    const end = min(next - 0.03, max(w.end, w.start + 0.26));
    const parts = w.w.replace(/e$/, w.w.length > 3 ? '' : 'e').match(/[^aeiouy]*[aeiouy]+[^aeiouy]*/g) || [w.w];
    const d = (end - w.start) / parts.length;
    parts.forEach((p, k) => {
      const v = (p.match(/[aeiouy]/) || ['a'])[0];
      const vis = /oo|ou/.test(p) ? 'viseme_U' : { a: 'viseme_aa', e: 'viseme_E', i: 'viseme_I', o: 'viseme_O', u: 'viseme_aa', y: 'viseme_I' }[v];
      syl.push({ a: w.start + k * d, b: w.start + (k + 1) * d, vis, lips: /^[mbpw]/.test(p) ? 'viseme_PP' : /^[fv]/.test(p) ? 'viseme_FF' : null, big: /ho/.test(p) });
    });
  });
  return (t) => {
    for (const s of syl) {
      if (t < s.a - 0.02 || t > s.b + 0.03) continue;
      if (s.lips && t < s.a + 0.07) return { [s.lips]: 0.9 };
      const u = clamp((t - s.a) / max(0.05, s.b - s.a));
      const env = clamp(min((t - s.a) / 0.07, (s.b - t) / 0.09));
      const k = env * (0.8 + 0.2 * sin(PI * u));
      return { [s.vis]: k, jawOpen: k * (s.big ? 0.55 : 0.22) };
    }
    return null;
  };
}
