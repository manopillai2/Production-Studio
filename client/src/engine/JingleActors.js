// Ep 44 "Jingle Bells": performers for the locally built cartoon characters (projects/ep44-jingle-bells/chars).
// Every frame is posed from scratch as a function of song time: two-bone IK for arms and legs, FK spine and head,
// shape-key faces. No mixer and no state, so any frame renders the same.
import * as THREE from 'three';
import { loadGLTF } from './three-common.js';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
const E = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
const { min, max, sin, cos, acos, PI } = Math;
export const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
export const ease = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
export const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));
export const bump = (t, a, b, f = 0.25) => ramp(t, a, a + f) * (1 - ramp(t, b - f, b));

function basis(dir, pole) {
  const x = dir.clone().normalize();
  const z = pole.clone().addScaledVector(x, -pole.dot(x));
  if (z.lengthSq() < 1e-8) z.set(0, 0, 1).addScaledVector(x, -x.z);
  z.normalize();
  const y = z.clone().cross(x);
  return new THREE.Matrix4().makeBasis(x, y, z);
}
/** The rotation that carries the rest segment (dir, pole) onto the new one. */
function swing(restDir, restPole, dir, pole) {
  const a = basis(restDir, restPole).transpose();
  return Q().setFromRotationMatrix(basis(dir, pole).multiply(a));
}
export function ik(S, T, a, b, pole) {
  const d0 = T.clone().sub(S); const len = d0.length() || 1e-4;
  const d = clamp(len, Math.abs(a - b) + 1e-3, a + b - 1e-3);
  const dir = d0.multiplyScalar(1 / len);
  const c = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1); const s = Math.sqrt(1 - c * c);
  const perp = pole.clone().addScaledVector(dir, -pole.dot(dir)); if (perp.lengthSq() < 1e-8) perp.set(0, 0, 1); perp.normalize();
  const mid = S.clone().addScaledVector(dir, a * c).addScaledVector(perp, a * s);
  return { mid, end: S.clone().addScaledVector(dir, d), perp };
}

class Rigged {
  constructor(gltf) {
    this.obj = skeletonClone(gltf.scene);
    this.holder = new THREE.Group(); this.holder.add(this.obj);
    this.obj.updateMatrixWorld(true);
    this.bones = {}; this.rest = {}; this.faces = [];
    this.obj.traverse((o) => {
      if (o.isBone || o.type === 'Bone') this.bones[o.name] = o;
      if (o.isMesh) {
        o.frustumCulled = false; o.castShadow = true; o.receiveShadow = false;
        if (o.morphTargetDictionary) this.faces.push(o);
        for (const m of [].concat(o.material)) { m.metalness = 0; }
      }
    });
    for (const [name, b] of Object.entries(this.bones)) {
      const p = V(); const q = Q(); const s = V(); b.matrixWorld.decompose(p, q, s);
      const pp = V(); const pq = Q(); const ps = V(); b.parent.matrixWorld.decompose(pp, pq, ps);
      this.rest[name] = { p, q, pq, local: b.position.clone(), scale: ps.x };
    }
    this.D = {}; this.P = {};
  }
  /** set a bone so that its rest orientation is turned by D (root space); parentD is the same for its parent bone */
  set(name, D, parentD) {
    const b = this.bones[name]; if (!b) return;
    const R = this.rest[name];
    const parentWorld = parentD ? parentD.clone().multiply(R.pq) : R.pq.clone();
    b.quaternion.copy(parentWorld.invert().multiply(D.clone().multiply(R.q)));
    this.D[name] = D;
  }
  /** joint position of a child given its posed parent */
  from(parent, child) { return this.rest[child].p.clone().sub(this.rest[parent].p).applyQuaternion(this.D[parent]).add(this.P[parent]); }
  chain(parent, name, R) { this.P[name] = this.from(parent, name); this.set(name, this.D[parent].clone().multiply(R), this.D[parent]); }
  moveRootBone(name, offset) {
    const R = this.rest[name]; this.bones[name].position.copy(R.local).add(offset.clone().applyQuaternion(R.pq.clone().invert()).multiplyScalar(1 / R.scale));
    this.P[name] = R.p.clone().add(offset);
  }
  morph(name, v) { for (const m of this.faces) { const i = m.morphTargetDictionary[name]; if (i !== undefined) m.morphTargetInfluences[i] = v; } }
  /** fix a prop onto a bone, placed with root-space rest coordinates */
  attach(boneName, mesh, at, quat = null) {
    const R = this.rest[boneName]; const inv = R.q.clone().invert();
    mesh.position.copy(at.clone().sub(R.p).applyQuaternion(inv)); mesh.quaternion.copy(inv.multiply(quat || Q()));
    this.bones[boneName].add(mesh);
    return mesh;
  }
  place(pos, quat) { this.holder.position.copy(pos); this.holder.quaternion.copy(quat); this.holder.updateMatrixWorld(); }
  toLocal(world) { return world.clone().sub(this.holder.position).applyQuaternion(this.holder.quaternion.clone().invert()).divideScalar(this.holder.scale.x); }
  toWorld(local) { return local.clone().multiplyScalar(this.holder.scale.x).applyQuaternion(this.holder.quaternion).add(this.holder.position); }
}

export class Biped extends Rigged {
  constructor(gltf, H, headRatio) {
    super(gltf);
    this.H = H; this.headH = H * headRatio; this.headRx = this.headH * 0.53; this.headY = H - this.headH / 2;
    const r = this.rest;
    this.armA = r.LeftArm.p.distanceTo(r.LeftForeArm.p);
    this.armB = r.LeftForeArm.p.distanceTo(r.LeftHand.p) + r.LeftHand.p.distanceTo(r.LeftHandIndex1.p);
    this.arm = this.armA + this.armB;
    this.thigh = r.LeftUpLeg.p.distanceTo(r.LeftLeg.p); this.shin = r.LeftLeg.p.distanceTo(r.LeftFoot.p);
    this.hipY = r.Hips.p.y; this.shY = r.LeftArm.p.y; this.shX = r.LeftArm.p.x; this.ankle = r.LeftFoot.p.y; this.legX = r.LeftUpLeg.p.x;
    this.palm = {}; this.headW = V();
  }
  /** a = { hip: V offset, hipR: [pitch,yaw,roll], spine: [..], head: [..], handL, handR, footL, footR (root space), kneeOut } */
  pose(a) {
    const hipD = E(a.hipR?.[0] || 0, a.hipR?.[1] || 0, a.hipR?.[2] || 0);
    this.moveRootBone('Hips', a.hip || V()); this.set('Hips', hipD, null);
    const sp = a.spine || [0, 0, 0]; const sq = E(sp[0] / 3, sp[1] / 3, sp[2] / 3);
    this.chain('Hips', 'Spine', sq); this.chain('Spine', 'Spine1', sq); this.chain('Spine1', 'Spine2', sq);
    const hd = a.head || [0, 0, 0];
    this.chain('Spine2', 'Neck', E(hd[0] * 0.35, hd[1] * 0.35, hd[2] * 0.35));
    this.chain('Neck', 'Head', E(hd[0] * 0.65, hd[1] * 0.65, hd[2] * 0.65));
    this.headW.copy(this.toWorld(this.P.Head.clone().add(V(0, this.headY - this.rest.Head.p.y, 0).applyQuaternion(this.D.Head))));
    const headC = this.toLocal(this.headW);
    for (const [side, m, key] of [['Left', 1, 'handL'], ['Right', -1, 'handR']]) {
      this.chain('Spine2', `${side}Shoulder`, Q());
      const S = this.from(`${side}Shoulder`, `${side}Arm`);
      const T = (a[key] || this.restHand(m)).clone();
      // keep the mitten out of the ball head: push out smoothly, never a jump
      const away = T.clone().sub(headC); const need = this.headRx + this.H * 0.045; const dl = away.length();
      if (dl < need) T.copy(headC).addScaledVector(away.normalize(), need);
      const bend = a.elbow || V(m * 0.7, -0.5, -0.6);
      const s = ik(S, T, this.armA, this.armB, V(bend.x === undefined ? m : Math.abs(bend.x) * m, bend.y, bend.z));
      const rest = this.rest[`${side}ForeArm`].p.clone().sub(this.rest[`${side}Arm`].p);
      const upD = swing(rest, V(0, 0, -1), s.mid.clone().sub(S), s.perp);
      const loD = swing(rest, V(0, 0, -1), s.end.clone().sub(s.mid), s.perp);
      this.P[`${side}Arm`] = S; this.set(`${side}Arm`, upD, this.D[`${side}Shoulder`]);
      this.P[`${side}ForeArm`] = s.mid; this.set(`${side}ForeArm`, loD, upD);
      this.set(`${side}Hand`, loD, loD);
      this.palm[side[0]] = this.toWorld(s.end);
    }
    for (const [side, m, key] of [['Left', 1, 'footL'], ['Right', -1, 'footR']]) {
      const S = this.from('Hips', `${side}UpLeg`);
      const T = (a[key] || V(m * this.legX * 1.05, this.ankle, 0)).clone();
      const s = ik(S, T, this.thigh, this.shin, V(m * (a.kneeOut || 0.12), 0, 1));
      const r1 = this.rest[`${side}Leg`].p.clone().sub(this.rest[`${side}UpLeg`].p); const r2 = this.rest[`${side}Foot`].p.clone().sub(this.rest[`${side}Leg`].p);
      const upD = swing(r1, V(0, 0, 1), s.mid.clone().sub(S), s.perp); const loD = swing(r2, V(0, 0, 1), s.end.clone().sub(s.mid), s.perp);
      this.set(`${side}UpLeg`, upD, this.D.Hips); this.set(`${side}Leg`, loD, upD);
      this.set(`${side}Foot`, E(a.footPitch || 0, 0, 0), loD);
    }
  }
  restHand(m) { return V(m * (this.shX + this.arm * 0.34), this.shY - this.arm * 0.86, this.arm * 0.12); }
}

export class Quad extends Rigged {
  constructor(gltf, H) {
    super(gltf); this.H = H;
    const r = this.rest;
    this.legs = ['FrontLegL', 'FrontLegR', 'RearUprL', 'RearUprR'].map((up) => {
      const front = up.startsWith('Front'); const s = up.slice(-1);
      const lo = front ? `FrontLwr${s}` : `RearLwr${s}`; const paw = front ? `FrontPaw${s}` : `RearPaw${s}`;
      return { up, lo, paw, parent: front ? 'Chest' : 'Hips', front, side: s, a: r[up].p.distanceTo(r[lo].p), b: r[lo].p.distanceTo(r[paw].p), home: r[paw].p.clone() };
    });
  }
  /** a = { body: [dy, pitch], neck: pitch, head: [pitch,yaw,roll], ears: droop, tail: [x,y], feet: [4 root-space targets] } */
  pose(a) {
    const [dy, pitch] = a.body || [0, 0];
    const bodyD = E(pitch, 0, 0);
    this.moveRootBone('Hips', V(0, dy, 0)); this.set('Hips', bodyD, null);
    this.chain('Hips', 'Spine', Q()); this.chain('Spine', 'Chest', Q());
    this.chain('Chest', 'Neck', E(a.neck || 0, 0, 0));
    const hd = a.head || [0, 0, 0];
    this.chain('Neck', 'Head', E(hd[0], hd[1], hd[2]));
    for (const s of ['L', 'R']) { const m = s === 'L' ? 1 : -1; if (this.bones[`Ear${s}`]) this.chain('Head', `Ear${s}`, E(-(a.ears || 0), 0, -m * (a.ears || 0) * 0.8)); }
    const tail = a.tail || [0, 0];
    let prev = 'Hips';
    for (let i = 1; i < 5 && this.bones[`Tail${i}`]; i++) { this.chain(prev, `Tail${i}`, E(tail[0] / 2, 0, tail[1] / 2)); prev = `Tail${i}`; }
    this.legs.forEach((L, i) => {
      const S = this.from(L.parent, L.up);
      const T = a.feet?.[i] || L.home;
      const s = ik(S, T, L.a, L.b, V(0, 0, L.front ? 1 : -1));
      const r1 = this.rest[L.lo].p.clone().sub(this.rest[L.up].p); const r2 = this.rest[L.paw].p.clone().sub(this.rest[L.lo].p);
      const upD = swing(r1, V(0, 0, 1), s.mid.clone().sub(S), s.perp.clone().multiplyScalar(L.front ? 1 : -1));
      const loD = swing(r2, V(0, 0, 1), s.end.clone().sub(s.mid), s.perp.clone().multiplyScalar(L.front ? 1 : -1));
      this.set(L.up, upD, this.D[L.parent]); this.set(L.lo, loD, upD); this.set(L.paw, Q(), loD);
    });
    this.headW = this.toWorld(this.P.Head.clone().add(V(0, this.H * 0.19, 0).applyQuaternion(this.D.Head)));
    this.muzzleW = this.toWorld(this.P.Head.clone().add(V(0, this.H * 0.11, this.H * 0.22).applyQuaternion(this.D.Head)));
  }
}

export async function loadBiped(name, H, headRatio) { return new Biped(await loadGLTF(`/media/localai/jingle/${name}.glb`), H, headRatio); }
export async function loadQuad(name, H, size = 1) { const q = new Quad(await loadGLTF(`/media/localai/jingle/${name}.glb`), H); q.holder.scale.setScalar(size); return q; }

// ---------------------------------------------------------------- lip-sync from the sung words
const VOWEL = { a: 'viseme_aa', e: 'viseme_E', i: 'viseme_I', o: 'viseme_O', u: 'viseme_U', y: 'viseme_I' };
const CONS = { m: 'viseme_PP', b: 'viseme_PP', p: 'viseme_PP', f: 'viseme_FF', v: 'viseme_FF', w: 'viseme_U', k: 'viseme_kk', g: 'viseme_kk', c: 'viseme_kk', q: 'viseme_kk', h: 'viseme_aa' };
const SPECIAL = { one: 'wan', the: 'tha', to: 'tu', you: 'yu', through: 'thru', laughing: 'lafing', your: 'yor', sleigh: 'slei', way: 'wei', bright: 'brait', night: 'nait', tonight: 'tunait', ride: 'raid', white: 'wait', two: 'tu' };
export const VISEMES = ['viseme_aa', 'viseme_E', 'viseme_I', 'viseme_O', 'viseme_U', 'viseme_PP', 'viseme_FF', 'viseme_TH', 'viseme_kk', 'viseme_nn'];
export function visemeTrack(words) {
  const segs = [];
  for (const w of words) {
    const s = SPECIAL[w.w] || w.w.replace(/'/g, '').replace(/ee|ea/g, 'i').replace(/oo/g, 'u').replace(/(?<=.)e$/, '');
    const parts = [];
    for (let i = 0; i < s.length; i++) {
      if (s.startsWith('th', i)) { parts.push({ v: 'viseme_TH', vowel: false }); i++; continue; }
      const ch = s[i]; const v = VOWEL[ch] || CONS[ch] || 'viseme_nn';
      if (parts.length && parts[parts.length - 1].v === v) continue;
      parts.push({ v, vowel: !!VOWEL[ch] });
    }
    const dur = w.e - w.s - 0.03; const nc = parts.filter((p) => !p.vowel).length; const nv = parts.length - nc;
    const cd = min(0.085, dur / (parts.length + nv)); const vd = nv ? (dur - nc * cd) / nv : 0;
    let t = w.s;
    for (const p of parts) { const d = p.vowel ? vd : cd; segs.push({ s: t, e: t + d, v: p.v, vowel: p.vowel, word: w }); t += d; }
  }
  return segs;
}
/** mouth weights at time t; gate(word) says whether this character sings that word */
export function mouthAt(track, t, gate, strength) {
  const out = {};
  for (const g of track) {
    if (t < g.s - 0.07 || t > g.e + 0.07 || !gate(g.word)) continue;
    const k = ramp(t, g.s - 0.06, g.s + 0.02) * (1 - ramp(t, g.e - 0.02, g.e + 0.06));
    const hold = g.vowel ? 1 - 0.22 * ramp(t, g.s + 0.35, g.e) + 0.05 * sin(t * 9) : 0.8;
    out[g.v] = min(1, (out[g.v] || 0) + k * hold * strength);
  }
  return out;
}
